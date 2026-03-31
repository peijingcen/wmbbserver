'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var respModel = require('../../../models/resp.js');
var cabDepoModel = require('../../../models/cabDepo.js');
var servDispModel = require('../../../models/servGuar.js');
var perscoreModel = require('../../../models/perscore.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var accesstokenModel = require('../../../models/accesstoken.js');
var request = require('request');
var moment = require('moment');

var SendtoWeChat = function(accesstoken, type, openid, cons, resp, servDisp, currName, depo, stat,
	reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime, callback) {
	var params = {};

	if(stat == 0 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=Cons&keyID=" + cons,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "您收到" + rescompName + "带服务保函的回复(回复号"+resp+")(保函号" + servDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": servDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=RespScan&keyID=" + resp,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "回复的服务保函(回复号"+resp+")(保函号" + servDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": servDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID=" + servDisp,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功购买了一个带服务保函的订单(保函号" + servDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": servDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo ,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=servDisp&keyID=" + servDisp,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功购买了一个带服务保函的订单(保函号" + servDisp + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": servDisp,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo ,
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
					respModel.getRespUnread(req.query.userName, function(err, result) {
						if(!err) {
							res.end('{"err":false,"errMsg":"","unreadCount":' + result[0].unreadCount + '}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				} else {
					respModel.getRespsCount(req.query.userName, req.query.cons, req.query.serv, req.query.servOpti, req.query.port, req.query.respStat,
						req.query.respTimeFrom, req.query.respTimeTo, req.query.unrespOnly,
						function(err, resultCount) {
							if(!err) {
								respModel.getResps(req.query.userName, req.query.rowCount, req.query.pageIndex, req.query.cons, req.query.serv,
									req.query.servOpti, req.query.port, req.query.respStat, req.query.respTimeFrom, req.query.respTimeTo, req.query.unrespOnly,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows + ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						});
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:resp/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				respModel.getResp(req.params.resp, function(err, result) {
					if(result.length) {
						res.end('{"err":false,"errMsg":"","resp":' + JSON.stringify(result[0]) + '}');
						respModel.read(req.query.userName, req.params.resp);
					} else {
						res.end('{"err":true,"errMsg":"该回复不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.post('/', function(req, res) {
		var score, balance, conser, currName, resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime,
			currCos, curr, accesstoken, Openid, resObj, Id, depo, cons, resp, servDisp, allDepo, tmp, consccto, respccto;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(err, msg) {
			if(err) {
				userModel.getUserSystPriv(req.body.user, function(err, result) {
					if(result.length && result[0].resp) {
						
						respModel.getRespLite(req.body.resp, function(err, resDet) {
							if(resDet.length > 0) {
								conser = resDet[0].conser;
								cons = resDet[0].cons;
								servDisp = resDet[0].servDisp;
								depo = req.body.trdepo;
								curr = req.body.trcurr;
								reqcompName = resDet[0].reqcompName;
								reqCompAlia = resDet[0].reqcompAlia;
								consccto = resDet[0].consccto;
								respccto = req.body.ccto;
								
								if(resDet[0].isGuar == 1) {
									cabDepoModel.getcabResidual(req.body.userName, req.body.user, function(err, resResi) {
										tmp = '';
										allDepo = resDet[0].depo ? parseFloat(resDet[0].depo) : 0;
										if(resDet[0].curr == 1) {
											allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
											balance = resResi[0].residual - allDepo;											
										} else {
											allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
											balance = resResi[0].resiUsd - allDepo;											
										}
										if (curr==1) {
											currName = '¥';
										} else {
											currName = '$';
										}
										rescompName = resResi[0].compName;
										resCompAlia = resResi[0].compAlia;										
										if(tmp) {
											respModel.newResp(req.body.resp, req.body.userName, req.body.respMemo ? req.body.respMemo : '',
												req.body.ccto ? req.body.ccto : '[]', req.body.expiTime, req.body.lastShutTime, req.body.delayhours,
												req.body.trcurr, req.body.trdepo,
												function(err, result) {
													if(!err) {
														respModel.addDepoResp(msg.user, msg.comp, resDet[0].servDisp, req.body.resp,
															8, resDet[0].curr, 0 - allDepo, balance, '回复服务，保函定金');
														//res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + '}');
														resp = result.insertId ? result.insertId : req.body.resp;
														perscoreModel.getperscorebyType('GRP', function(err, resultscore) {
															if(resultscore.length) {
																score = resultscore[0].score;
																perscoreModel.newperscore(msg.user, 'GRP', (result.insertId ? result.insertId : req.body.resp), '回复', function(err, newresult) {
																	if(!err) {
																		res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":' + score + '}');
																	} else {
																		res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":0}');
																	}
																});
															} else {
																res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":0}');
															}
														});

														wmbbuserModel.getwxTokenByuser(conser, function(err, resultpayUser) {
															console.log('resultpayUser=' + JSON.stringify(resultpayUser));
															if(resultpayUser.length > 0) {
																if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																		if(!err) {
																			accesstoken = resultaccesstoken[0].access_token;
																			console.log('accesstoken=' + accesstoken);
																			Openid = resultpayUser[0].wxtoken;
																			console.log('Openid=' + Openid);

																			SendtoWeChat(accesstoken, 'F', Openid, cons, resp, servDisp, currName, depo, 0,
																				reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																				function(err, resp, body) {
																					if(!err && body) {
																						resObj = JSON.parse(body);
																						console.log(resObj);
																					}
																				})
																		}
																	});
																}
															}
														});

														wmbbuserModel.getwxTokenByuser(req.body.user, function(err, resultpayUser) {
															console.log('resultpayUser=' + JSON.stringify(resultpayUser));
															if(resultpayUser.length > 0) {
																if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																	accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																		if(!err) {
																			accesstoken = resultaccesstoken[0].access_token;
																			console.log('accesstoken=' + accesstoken);
																			Openid = resultpayUser[0].wxtoken;
																			console.log('Openid=' + Openid);

																			SendtoWeChat(accesstoken, 'S', Openid, cons, resp, servDisp, currName, depo, 0,
																				reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																				function(err, resp, body) {
																					if(!err && body) {
																						resObj = JSON.parse(body);
																						console.log(resObj);
																					}
																				})
																		}
																	});
																}
															}
														});

													    JSON.parse(consccto).forEach(function (m) {
													    	console.log('muser1='+m.user);
															wmbbuserModel.getwxTokenByuser(m.user, function(err, resultpayUser) {
																console.log('resultpayUser=' + JSON.stringify(resultpayUser));
																if(resultpayUser.length > 0) {
																	if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																		accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																			if(!err) {
																				accesstoken = resultaccesstoken[0].access_token;
																				console.log('accesstoken=' + accesstoken);
																				Openid = resultpayUser[0].wxtoken;
																				console.log('Openid=' + Openid);
	
																				SendtoWeChat(accesstoken, 'F', Openid, cons, resp, servDisp, currName, depo, 0,
																					reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																					function(err, resp, body) {
																						if(!err && body) {
																							resObj = JSON.parse(body);
																							console.log(resObj);
																						}
																					})
																			}
																		});
																	}
																}
															});					    	
													    });

													    JSON.parse(respccto).forEach(function (m) {
													    	console.log('muser2='+m.user);
															wmbbuserModel.getwxTokenByuser(m.user, function(err, resultpayUser) {
																console.log('resultpayUser=' + JSON.stringify(resultpayUser));
																if(resultpayUser.length > 0) {
																	if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
																		accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																			if(!err) {
																				accesstoken = resultaccesstoken[0].access_token;
																				console.log('accesstoken=' + accesstoken);
																				Openid = resultpayUser[0].wxtoken;
																				console.log('Openid=' + Openid);
	
																				SendtoWeChat(accesstoken, 'S', Openid, cons, resp, servDisp, currName, depo, 0,
																					reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																					function(err, resp, body) {
																						if(!err && body) {
																							resObj = JSON.parse(body);
																							console.log(resObj);
																						}
																					})
																			}
																		});
																	}
																}
															});						    	
													    });														
														
														
													} else {
														res.end('{"err":true,"errMsg":"回复失败。"}');
													}
												});
										} else {
											res.end('{"err":true,"errMsg":"余额不足。"}');
										}
									})
								} else {
									respModel.newResp(req.body.resp, req.body.userName, req.body.respMemo ? req.body.respMemo : '',
										req.body.ccto ? req.body.ccto : '[]', req.body.expiTime, req.body.lastShutTime, req.body.delayhours,
										req.body.trcurr, req.body.trdepo,
										function(err, result) {
											if(!err) {
												//res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + '}');
												perscoreModel.getperscorebyType('RP', function(err, resultscore) {
													if(resultscore.length) {
														score = resultscore[0].score;
														perscoreModel.newperscore(msg.user, 'RP', (result.insertId ? result.insertId : req.body.resp), '回复', function(err, newresult) {
															if(!err) {
																res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":' + score + '}');
															} else {
																res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":0}');
															}
														});
													} else {
														res.end('{"err":false,"errMsg":"","resp":' + (result.insertId ? result.insertId : req.body.resp) + ',"score":0}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":"回复失败。"}');
											}
										});
								}
							} else {
								res.end('{"err":true,"errMsg":"操作异常。"}');
							}
						})
					} else {
						res.end('{"err":true,"errMsg":"禁止回复，请联系客服。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/:resp/', function(req, res) {
		var score, cons, depo, EType, user, resper, servDisp, accesstoken, Openid, resObj, Id, curr, currName,
			resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				if(req.body.skip) {
					respModel.skip(req.params.resp, function(err, result) {
						if(err) {
							res.end('{"err":true,"errMsg":"忽略操作异常。"}');
						} else {
							res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + '}');
						}
					});
				} else if(req.body.scor) {
					respModel.getRespScor(req.params.resp, function(err, result) {
						if(result.length > 0 && (result[0].respStat == 30 || result[0].respStat == 40)) {
							if(result[0].scor) {
								res.end('{"err":true,"errMsg":"该回复已评价。"}');
							} else {
								respModel.score(req.params.resp, req.body.scor, req.body.scorDet, function(err, result) {
									if(err) {
										res.end('{"err":true,"errMsg":"评分操作异常。"}');
									} else {
										res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + '}');
									}
								});
							}
						} else {
							res.end('{"err":true,"errMsg":"该回复未收藏。"}');
						}
					});
				} else if(req.body.respStat) {
					if(req.body.respStat == 30) {
						respModel.editState30(req.params.resp, msg.user, msg.comp, function(err, resultstr) {

							if(!err) {
								respModel.getRespLite(req.params.resp, function(err, result) {
									resper = result[0].resper;
									Id = result[0].servDisp;
									depo = result[0].trdepo;
									curr = result[0].trcurr;
									reqcompName = result[0].reqcompName;
									reqCompAlia = result[0].reqcompAlia;
									rescompName = result[0].rescompName;
									resCompAlia = result[0].rescompAlia;
									if (curr == 1) {
										currName = '¥';
									} else {
										currName = '$';
									}
									console.log('depo='+depo);
									if(result[0].isGuar == 1) {

										perscoreModel.getperscorebyType('GCONZB', function(err, resultscore) {
											if(resultscore.length) {
												score = resultscore[0].score;
												perscoreModel.newperscore(msg.user, 'GCONZB', req.params.resp, '中标', function(err, newresult) {
													if(!err) {
														res.end('{"err":false,"errMsg":"' + resultstr + '","resp":' + req.params.resp + ',"score":' + score + '}');
													} else {
														res.end('{"err":false,"errMsg":"' + resultstr + '","resp":' + req.params.resp + ',"score":0}');
													}
												});
											} else {
												res.end('{"err":false,"errMsg":"' + resultstr + '","resp":' + req.params.resp + ',"score":0}');
											}
										});

										console.log('msg.user='+msg.user);
										console.log('resper='+resper);
										console.log('resCompAlia='+resCompAlia);
										

										wmbbuserModel.getwxTokenByuser(msg.user, function(err, resultpayUser) {
											console.log('resultpayUser=' + JSON.stringify(resultpayUser));
											if(resultpayUser.length > 0) {
												if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
														if(!err) {
															accesstoken = resultaccesstoken[0].access_token;
															//console.log('accesstoken='+accesstoken);
															Openid = resultpayUser[0].wxtoken;
															console.log('Openid=' + Openid);
															//		accesstoken, type, openid,Id,currName,depo,stat,resCompAlia,rescompName,creatTime,
															SendtoWeChat(accesstoken, 'F', Openid, Id, Id, Id, currName, depo, 10,
																reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																function(err, resp, body) {
																	if(!err && body) {
																		resObj = JSON.parse(body);
																		console.log(resObj);
																	}
																})
														}
													});
												}
											}
										});

										wmbbuserModel.getwxTokenByuser(resper, function(err, resultpayUser) {
											console.log('resultpayUser=' + JSON.stringify(resultpayUser));
											if(resultpayUser.length > 0) {
												if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
													accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
														if(!err) {
															accesstoken = resultaccesstoken[0].access_token;
															//console.log('accesstoken='+accesstoken);
															Openid = resultpayUser[0].wxtoken;
															console.log('Openid=' + Openid);
															//		accesstoken, type, openid,Id,currName,depo,stat,resCompAlia,rescompName,creatTime,
															SendtoWeChat(accesstoken, 'S', Openid, Id, Id, Id, currName, depo, 10,
																reqCompAlia, reqcompName, resCompAlia, rescompName, creatTime,
																function(err, resp, body) {
																	if(!err && body) {
																		resObj = JSON.parse(body);
																		console.log(resObj);
																	}
																})
														}
													});
												}
											}
										});

									} else {
										//res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + '}');
										perscoreModel.getperscorebyType('CONZB', function(err, resultscore) {
											if(resultscore.length) {
												score = resultscore[0].score;
												perscoreModel.newperscore(msg.user, 'CONZB', req.params.resp, '中标', function(err, newresult) {
													if(!err) {
														res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + ',"score":' + score + '}');
													} else {
														res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + ',"score":0}');
													}
												});
											} else {
												res.end('{"err":false,"errMsg":"","resp":' + req.params.resp + ',"score":0}');
											}
										});
									}
								})
							} else {
								res.end('{"err":true,"errMsg":"操作回复失败。"}');
							}
						});
					} else {
						res.end('{"err":true,"errMsg":"参数错误。"}');
					}
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};