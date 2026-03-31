'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var consModel = require('../../../models/cons.js');
var cabDepoModel = require('../../../models/cabDepo.js');
var servDispModel = require('../../../models/servGuar.js');
var perscoreModel = require('../../../models/perscore.js');

var SendtoWeChat = function(accesstoken, type, openid, Id, enqu, cabDisp, currName, depo, stat, reqCompAlia, reqcompName, creatTime, callback) {
	var params = {};
	if(stat == 0 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=ReplNull&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功发布了一个带服务保函的咨询(咨询号" + enqu + ")(保函号" + servDisp + ")。",
					"color": "#173177"
				},
				"keyword1": {
					"value": cabDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": "",
					"color": "#173177"
				},
				"keyword4": {
					"value": "待报价",
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=Enqu&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功发布了一个带服务保函的咨询(咨询号" + Id + ")(保函号" + servDisp + ")。",
					"color": "#173177"
				},
				"keyword1": {
					"value": cabDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": "",
					"color": "#173177"
				},
				"keyword4": {
					"value": "待报价",
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	console.log('params=' + JSON.stringify(params));
	var content = JSON.stringify(params);
	var options = {
		header: 'Content-Type:application/x-www-form-urlencoded',
		method: 'post',
		url: 'https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=' + accesstoken,
		body: JSON.stringify(params)
	};

	request(options, function(err, resp, body) {
		callback(err, resp, body)
	})
};

module.exports = function(router) {
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				if(req.query.unread) {
					consModel.getConsUnread(req.query.userName, function(err, result) {
						if(!err) {
							res.end('{\"err\":false,\"errMsg\":\"\",\"unreadCount\":' + result[0].unreadCount + '}');
						} else {
							res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
						}
					});
				} else {
					consModel.servOverdue(function(err, result) {
						consModel.getconssCount(req.query.userName, req.query.serv, req.query.servOpti,
							req.query.port, req.query.consStat, req.query.consTimeFrom, req.query.consTimeTo, req.query.unreadOnly,
							function(err, resultCount) {
								if(!err) {
									consModel.getconss(req.query.rowCount, req.query.pageIndex, req.query.userName, req.query.serv, req.query.servOpti,
										req.query.port, req.query.consStat, req.query.consTimeFrom, req.query.consTimeTo, req.query.unreadOnly,
										function(err, result) {
											res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows + ',"rowCount":' + result.length + ',"rows":' +
												JSON.stringify(result) + '}');
										});
								} else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
					});
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:cons/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				consModel.servOverdue(function(err, result) {
					consModel.getcons(req.params.cons, function(err, result) {
						if(result.length) {
							res.end('{"err":false,"errMsg":"","cons":' + JSON.stringify(result[0]) + '}');
							consModel.read(req.query.userName, req.params.cons);
						} else {
							res.end('{"err":true,"errMsg":"该咨询不存在。"}');
						}
					});
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.post('/', function(req, res) {
		var score, balance, conser, cons;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				userModel.getUserSystPriv(req.body.user, function(err, result) {
					conser = msg.user;
					if(result.length && result[0].cons) {
						if(req.body.isGuar == 1) {
							cabDepoModel.getcabResidual(req.body.userName, req.body.user, function(err, resResi) {
								var tmp = '';
								var allDepo = req.body.depo ? parseFloat(req.body.depo) : 0;
								if(req.body.curr == 1) {
									allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
									balance = resResi[0].residual - allDepo;
								} else {
									allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
									balance = resResi[0].resiUsd - allDepo;
								}
								if(tmp) {
									consModel.newcons(req.body.userName, req.body.serv, req.body.servOpti,
										req.body.port ? req.body.port : 0, req.body.consMemo ? req.body.consMemo : '',
										req.body.sendTo ? req.body.sendTo : '[]', req.body.ccto ? req.body.ccto : '[]',
										req.body.match ? req.body.match : 0, req.body.mngr ? req.body.mngr : 0, req.body.expiDate,
										req.body.isGuar,
										function(err, cons) {
											if(err) {
												res.end('{"err":true,"errMsg":"新建咨询失败。"}');
											} else {
												cons = cons.insertId;
												perscoreModel.getperscorebyType('GCON', function(err, resultscore) {
													if(resultscore.length) {
														score = resultscore[0].score;
														perscoreModel.newperscore(req.body.user, 'GCON', cons.insertId, '新增咨询', function(err, newresult) {
															if(!err) {
																res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":' + score + '}');
															} else {
																res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":0}');
															}
														});
													} else {
														res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":0}');
													}
												});

												servDispModel.newServDispcons(cons.insertId, msg.user, req.body.serv, req.body.servOpti, req.body.port, req.body.curr, req.body.depo,
													req.body.reqTar, req.body.resTar, req.body.expiTime, '',
													function(err, result) {
														if(result.affectedRows) {
															servDispModel.addDepoRes(msg.user, msg.comp, result.insertId, cons.insertId, 7, req.body.curr, 0 - allDepo, balance, '咨询发起，保函定金');

															//res.end('{\"err\":false,\"errMsg\":\"\",\"cons\":' + cons.insertId + '}');
														} else {
															res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
														}
													});

												/*
												cons, user, serv, servOpti, port, curr, depo, reqTar, resTar, expiTime
												consModel.addDepoCon(msg.user, msg.comp, cons.insertId, 7, req.body.curr, 0 - allDepo, '求服务押金');
												res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + '}');
												*/

											}
										});
								} else {
									res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
								}
							})
						} else {
							consModel.newcons(req.body.userName, req.body.serv, req.body.servOpti,
								req.body.port ? req.body.port : 0, req.body.consMemo ? req.body.consMemo : '',
								req.body.sendTo ? req.body.sendTo : '[]', req.body.ccto ? req.body.ccto : '[]',
								req.body.match ? req.body.match : 0, req.body.mngr ? req.body.mngr : 0, req.body.expiDate,
								null,
								function(err, cons) {
									if(err) {
										res.end('{"err":true,"errMsg":"新建咨询失败。"}');
									} else {
										perscoreModel.getperscorebyType('CON', function(err, resultscore) {
											if(resultscore.length) {
												score = resultscore[0].score;
												perscoreModel.newperscore(req.body.user, 'CON', cons.insertId, '新增咨询', function(err, newresult) {
													if(!err) {
														res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":' + score + '}');
													} else {
														res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":0}');
													}
												});
											} else {
												res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + ',"score":0}');
											}
										});
										//res.end('{"err":false,"errMsg":"","cons":' + cons.insertId + '}');
									}
								});
						}
					} else {
						res.end('{"err":true,"errMsg":"禁止咨询，请联系客服。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/:cons/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				if(req.body.consStat) {
					if(req.body.consStat == 40) {
						consModel.editState40(req.params.cons, msg.user, msg.comp, function(err, result) {
							if(result.affectedRows) {
								res.end('{"err":false,"errMsg":"","cons":' + req.params.cons + '}');
							} else {
								res.end('{"err":true,"errMsg":"操作咨询失败。"}');
							}
						});
					} else if(req.body.consStat == 50) {
						consModel.editState50(req.params.cons, msg.user, msg.comp, function(err, result) {
							if(!err) {
								res.end('{"err":false,"errMsg":"","cons":' + req.params.cons + '}');
							} else {
								res.end('{"err":true,"errMsg":"' + result + '"}');
							}
						});
					} else {
						res.end('{"err":true,"errMsg":"请传入正确的状态值。"}');
					}
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};