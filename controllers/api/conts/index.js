'use strict';

var userModel = require('../../../models/user.js');
var contModel = require('../../../models/cont.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
			if (result) {
			contModel.getContCount(msg.user, msg.comp, req.query.serv, req.query.servOpti, req.query.port,
				req.query.creator, req.query.user, req.query.enab, function(err, resultCount) {
					if (!err) {
						contModel.getConts(req.query.rowCount, req.query.pageIndex, msg.user, msg.comp, req.query.serv,
							req.query.servOpti, req.query.port, req.query.creator, req.query.user, req.query.enab, function (err, result) {
							contModel.getVipCont(msg.user, msg.comp, function(err, resVipCnt){
								contModel.chkUserVipCont(msg.user, function (err, resAllCnt) {
									var cnt = resAllCnt[0].isVip == 1 ? resAllCnt[0].contCount : 0;
									res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
									',"rowCount":' + result.length + ',"allVipCount":' + cnt + ',"vipCount":' + resVipCnt[0].vipCount + ',' +
									'"platCount":' + resVipCnt[0].platCount + ',"pushCount":' + resVipCnt[0].pushCount + ',' +
									'"rows":' + JSON.stringify(result) + '}');
								})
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
	router.get('/Detail/:cont/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				contModel.getCont(req.params.cont, 0, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","cont":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"服务优势不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情chat
	router.get('/Chat/:contchat/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				contModel.getContchat(req.params.contchat, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","contchat":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"服务优势不存在。"}');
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
				contModel.existsCont(req.body.serv, req.body.servOpti, req.body.port, req.body.user, function(err, result) {
					if (result.length) {
						res.end('{\"err\":true,\"errMsg\":\"该服务优势已存在。\"}');
					}
					else {
						contModel.newCont(msg.user, msg.comp, req.body.serv, req.body.servOpti, req.body.port, req.body.user,
						req.body.labe, req.body.inLabe, function(err, result) {
							if (result) {
								res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + result.insertId + '}');
							}
							else {
								res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
							}
						});
					}
				});
			}
			else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

  //修改
  router.put('/:cont/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        if (req.body.addToVip) {
          contModel.chkUserVipCont(msg.user, function(err, resVip) {
            if (resVip[0].isVip == 1) {
              contModel.getVipCont(msg.user, msg.comp, function(err, resVipCnt) {
                if (resVipCnt[0].vipCount < resVip[0].contCount) {
                  contModel.newVipCont(req.params.cont, msg.user, msg.comp, function (err, result) {
                    if (result.affectedRows) {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + req.params.cont + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"该服务优势未启用或已是会员展示优势。\"}');
                    }
                  })
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"会员展示数量已到上限。\"}');
                }
              })
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"您未开通会员或会员已过期。\"}');
            }
          });
        }
        else {
          contModel.editCont(msg.user, msg.comp, req.params.cont, req.body.enab, req.body.labe, req.body.inLabe, function(err, result) {
            if (result.affectedRows) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + req.params.cont + '}');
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

  //批量修改
  router.put('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        if (req.body.chgStat) {
          contModel.editContStats(msg.user, msg.comp, conts, req.body.enab, function(err, result) {
            if (result.affectedRows) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + row + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
        else {
          contModel.editConts(msg.user, msg.comp, conts, req.body.labe, req.body.inLabe, function(err, result) {
            if (result.affectedRows) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + row + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"token失效。\"}');
      }
    });
  });
  
  //删除
  router.delete('/:cont/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        contModel.delcont(req.params.cont, function(err, result) {
          if (result.affectedRows) {
          	contModel.delPlatProv(req.params.cont);
            res.end('{"err":false,"errMsg":"","cont":' + req.params.cont + '}');
          }
          else {
            res.end('{"err":true,"errMsg":"删除失败。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });  
  
};
