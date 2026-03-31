'use strict';

var userModel = require('../../../models/user.js');
var advaModel = require('../../../models/advantage.js');

module.exports = function (router) {
  //列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
			if (result) {
				advaModel.getAdvantagesCount(msg.user, msg.comp, req.query.serv, req.query.depaLine, req.query.depaPort, 
				req.query.destLine, req.query.destPort, req.query.creator, req.query.user,
				req.query.enab, req.query.advaType, req.query.booking, req.query.freight,
				req.query.qing, req.query.shipSpace, function(err, resultCount) {
					if (!err) {
						advaModel.getAdvantages(req.query.rowCount, req.query.pageIndex, msg.user, msg.comp, req.query.serv, 
						req.query.depaLine, req.query.depaPort, req.query.destLine, req.query.destPort, req.query.creator, req.query.user, req.query.enab, req.query.advaType,
						req.query.booking, req.query.freight, req.query.qing, req.query.shipSpace, function (err, result) {
							advaModel.getVipAdvantage(msg.user, msg.comp, function(err, resVipCnt){
								advaModel.chkUserVipAdva(msg.user, function (err, resAllCnt) {
									var cnt = resAllCnt[0].isVip == 1 ? resAllCnt[0].advaCount : 0;
									res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
									',"rowCount":' + result.length + ',"allVipCount":' + cnt + ',"vipCount":' + resVipCnt[0].vipCount + ',' +
									'"platCount":' + resVipCnt[0].platCount + ',"pushCount":' + resVipCnt[0].pushCount + ',' +
									'"rows":' + JSON.stringify(result) + '}');
								});
							});
						});
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/Detail/:advantage/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				advaModel.getAdvantage(req.params.advantage, 0, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","advantage":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"优势不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/Chat/:advantagechat/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				advaModel.getAdvantagechat(req.params.advantagechat, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","advantagechat":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"优势不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if (result) {
				var a = [];
				if (req.body.isDepa) {
					advaModel.existsdepaLineAdva(req.body.serv, req.body.carr, req.body.depaLine, req.body.destPort, req.body.user,
					function(err, result) {
						if (result.length <= 0) {
							advaModel.newAdvantage(msg.user, msg.comp, req.body.serv, req.body.carr, req.body.depaLine,0,0, req.body.destPort, req.body.user,
							req.body.labe, req.body.inLabe, req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace,
								function(err, result) {
								if (result) {
									res.end('{"err":false,"errMsg":"","advantage":' + result.insertId + '}');
								}
								else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
						}
						else {
							res.end('{"err":true,"errMsg":"优势已存在。"}');
						}
					});
				}
				if (req.body.isDest) {
					advaModel.existsdestLineAdva(req.body.serv, req.body.depaPort, req.body.destLine, req.body.user,
					function(err, result) {
						if (result.length <= 0) {
							advaModel.newAdvantage(msg.user, msg.comp, req.body.serv, 0, req.body.depaPort, req.body.destLine,0, req.body.user,
							req.body.labe, req.body.inLabe, req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace,
							function(err, result) {
								if (result) {
									res.end('{"err":false,"errMsg":"","advantage":' + result.insertId + '}');
								}
								else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
						}
						else {
							res.end('{"err":true,"errMsg":"优势已存在。"}');
						}
					});
				}
				if (req.body.isPort) {
					advaModel.existsdepaLineAdva(req.body.serv, req.body.carr, req.body.depaPort, req.body.destPort, req.body.user,
					function(err, result) {
						if (result.length <= 0) {
							advaModel.newAdvantage(msg.user, msg.comp, req.body.serv, req.body.carr,0, req.body.depaPort,0, req.body.destPort, req.body.user,
							req.body.labe, req.body.inLabe, req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace,
							function(err, result) {
								if (result) {
									res.end('{\"err\":false,\"errMsg\":\"\",\"advantage\":' + result.insertId + '}');
								}
								else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
						}
						else {
							res.end('{\"err\":true,\"errMsg\":\"优势已存在。\"}');
						}
					});
				}        
				if (req.body.isSpec) {
					advaModel.existsAdvaSpec(req.body.serv, req.body.depaPort, req.body.user, function(err, result) {
						if (result.length <= 0) {
							advaModel.newAdvaSpec(msg.user, msg.comp, req.body.serv, req.body.depaPort, req.body.user, req.body.labe,
							req.body.inLabe, function(err, result) {
								if (result) {
									res.end('{"err":false,"errMsg":"","advantage":' + result.insertId + '}');
								}
								else {
									res.end('{"err":true,"errMsg":"操作异常。"}');
								}
							});
						}
						else {
							res.end('{"err":true,"errMsg":"优势已存在。"}');
						}
					});
				}
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//修改
	router.put('/:advantage/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        if (req.body.addToVip) {
          advaModel.chkUserVipAdva(msg.user, function(err, resVip) {
            if (resVip[0].isVip == 1) {
              advaModel.getVipAdvantage(msg.user, msg.comp, function(err, resVipCnt) {
                if (resVipCnt[0].vipCount < resVip[0].advaCount) {
                  advaModel.newVipAdva(req.params.adva, msg.user, msg.comp, function (err, result) {
                    if (result.affectedRows) {
                      res.end('{"err":false,"errMsg":"","advantage":' + req.params.advantage + '}');
                    }
                    else {
                      res.end('{"err":true,"errMsg":"该优势未启用或已是会员展示优势。"}');
                    }
                  })
                }
                else {
                  res.end('{"err":true,"errMsg":"会员展示数量已到上限。"}');
                }
              })
            }
            else {
              res.end('{"err":true,"errMsg":"您未开通会员或会员已过期。"}');
            }
          });
        }
        else {
          advaModel.editAdvantage(msg.user, msg.comp, req.params.advantage, req.body.enab, req.body.labe, req.body.inLabe,
            req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace, function(err, result) {
            	console.log('result='+JSON.stringify(result));
              if (result.affectedRows) {
                res.end('{"err":false,"errMsg":"","advantage":' + req.params.advantage + '}');
              }
              else {
                res.end('{"err":true,"errMsg":"操作异常。"}');
              }
            });
        }
      }
		else {
			res.end('{"err":true,"errMsg":"登录失效。"}');
		}
    });
	});

	//批量修改
	router.put('/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if (result) {
				if (req.body.chgStat) {
					advaModel.editAdvantageStats(msg.user, msg.comp, req.body.advantages, req.body.enab, function(err, result) {
						if (result.affectedRows) {
							res.end('{\"err\":false,\"errMsg\":\"\",\"advantage\":' + row + '}');
						}
						else {
							res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
						}
					});
				}
				else {
					advaModel.editAdvantages(msg.user, msg.comp, req.body.advantages, req.body.labe, req.body.inLabe, req.body.booking,
					req.body.freight, req.body.qing, req.body.shipSpace, function(err, result) {
						if (result.affectedRows) {
							res.end('{\"err\":false,\"errMsg\":\"\",\"advantage\":' + row + '}');
						}
						else {
							res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
						}
					});
				}
			}
			else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//删除
	router.delete('/:advantage/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,msg) {
			//console.log('result='+JSON.stringify(result));
			if (result) {
				advaModel.deladvantage(req.params.advantage, function(err, result) {
					console.log('result='+JSON.stringify(result));
					if (result.affectedRows) {
						advaModel.delPlatProvYJ(req.params.advantage);
						res.end('{"err":false,"errMsg":"","advantage":' + req.params.advantage + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	}); 


};
